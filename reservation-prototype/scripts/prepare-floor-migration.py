"""Build an atomic D1 import using the live schema (no guest data is downloaded)."""
import json, re, sys
from pathlib import Path

def rewrite_name(sql, old, new):
    pat=r'(?i)^(CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?)(?:"'+old+r'"|`'+old+r'`|\['+old+r'\]|'+old+r')(?=\s*\()'
    result,n=re.subn(pat,lambda m:m.group(1)+new,sql,count=1)
    if n!=1: raise ValueError("Unexpected table definition: "+old)
    return result

def build(rows):
    defs={r["name"]:r for r in rows}
    assert "reservations" in defs and "reservation_tables" in defs
    parent=defs["reservations"]["sql"]
    child=defs["reservation_tables"]["sql"]
    # Preserve actual production columns, defaults, constraints and references.
    # Widen only the guest-count constraint; keep all prior data and constraints.
    updated,n=re.subn(r'(?i)(party_size\s+BETWEEN\s+1\s+AND\s+)8\b',r'\g<1>36',parent)
    if not n and not re.search(r'(?i)party_size\s+BETWEEN\s+1\s+AND\s+36\b',parent):
        raise ValueError("Unexpected live party_size constraint; refusing to rebuild")
    updated=re.sub(r'(?i)duration_minutes\s+IN\s*\(\s*60\s*,\s*90\s*,\s*120\s*\)',"duration_minutes IN (45,60,75,90,105,120)",updated)
    stmts=[]
    if updated!=parent:
        parent_new=rewrite_name(updated,"reservations","reservations_new")
        child_new=rewrite_name(child,"reservation_tables","reservation_tables_new")
        child_new,n=re.subn(r'(?i)(REFERENCES\s+)(?:"reservations"|\[reservations\]|`reservations`|reservations)(?=\s*\()',r'\g<1>reservations_new',child_new)
        if n!=1: raise ValueError("Unexpected reservation_tables foreign key")
        objs=[r for r in rows if r["type"] in ("index","trigger") and r.get("sql") and r["tbl_name"] in ("reservations","reservation_tables")]
        quote=lambda x:'"'+x.replace('"','""')+'"'
        stmts += [parent_new, child_new,
            "INSERT INTO reservations_new SELECT * FROM reservations",
            "INSERT INTO reservation_tables_new SELECT * FROM reservation_tables",
            "CREATE TABLE reservation_migration_guard (ok INTEGER CHECK (ok=1))",
            "INSERT INTO reservation_migration_guard SELECT CASE WHEN (SELECT COUNT(*) FROM reservations_new)=(SELECT COUNT(*) FROM reservations) AND (SELECT COUNT(*) FROM reservation_tables_new)=(SELECT COUNT(*) FROM reservation_tables) THEN 1 ELSE 0 END",
            "DROP TABLE reservation_migration_guard"]
        stmts += [f"DROP TRIGGER {quote(r['name'])}" for r in objs if r["type"]=="trigger"]
        stmts += ["DROP TABLE reservation_tables","DROP TABLE reservations","ALTER TABLE reservations_new RENAME TO reservations","ALTER TABLE reservation_tables_new RENAME TO reservation_tables"]
        stmts += [r["sql"] for r in objs]
    # Retain all legacy table rows and reservation references, disable rather than delete.
    stmts += ["UPDATE dining_tables SET capacity=CASE id WHEN 1 THEN 4 WHEN 2 THEN 2 WHEN 3 THEN 4 WHEN 4 THEN 4 WHEN 5 THEN 4 WHEN 6 THEN 4 WHEN 7 THEN 2 ELSE capacity END, is_active=CASE WHEN id BETWEEN 1 AND 7 THEN 1 ELSE 0 END",
              "CREATE TABLE floor_migration_guard (ok INTEGER CHECK(ok=1))",
              "INSERT INTO floor_migration_guard SELECT CASE WHEN (SELECT COUNT(*) FROM dining_tables WHERE is_active=1)=7 AND (SELECT SUM(capacity) FROM dining_tables WHERE is_active=1)=24 THEN 1 ELSE 0 END",
              "DROP TABLE floor_migration_guard"]
    stmts += ["""CREATE TRIGGER IF NOT EXISTS prevent_online_unresolved_seating
    BEFORE INSERT ON reservations
    WHEN NEW.source='online' AND NEW.status IN ('requested','confirmed','seated') AND EXISTS (
      SELECT 1 FROM reservations r LEFT JOIN reservation_tables rt ON rt.reservation_id=r.id
      LEFT JOIN dining_tables dt ON dt.id=rt.table_id AND dt.is_active=1
      WHERE r.status IN ('requested','confirmed','seated')
      AND julianday(r.reservation_date||'T'||r.start_time)<julianday(NEW.end_date||'T'||NEW.end_time)
      AND julianday(NEW.reservation_date||'T'||NEW.start_time)<julianday(r.end_date||'T'||r.end_time)
      GROUP BY r.id HAVING COALESCE(SUM(dt.capacity),0)<r.party_size
    ) BEGIN SELECT RAISE(ABORT,'MANUAL_SEATING_CONFLICT'); END"""]
    return ";\n".join(s.strip().rstrip(";") for s in stmts)+";\n"

if __name__=="__main__":
    data=json.loads(Path(sys.argv[1]).read_text())
    rows=data[0]["results"]
    Path(sys.argv[2]).write_text(build(rows))
