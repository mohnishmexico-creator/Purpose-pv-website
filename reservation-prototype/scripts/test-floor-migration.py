import importlib.util, sqlite3
from pathlib import Path
spec=importlib.util.spec_from_file_location("migrate",Path(__file__).with_name("prepare-floor-migration.py"))
mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
db=sqlite3.connect(":memory:");db.row_factory=sqlite3.Row
for file in sorted(Path("migrations").glob("*.sql")):
    db.executescript(file.read_text())
db.execute("INSERT INTO reservations(id,confirmation_code,guest_name,phone,party_size,reservation_date,start_time,duration_minutes,end_time,end_date) VALUES ('fixture','TEST','Synthetic','0000000',8,'2027-01-03','17:00',120,'19:00','2027-01-03')")
db.execute("INSERT INTO reservation_tables VALUES ('fixture',1)")
db.commit()
schema=[dict(r) for r in db.execute("SELECT type,name,tbl_name,sql FROM sqlite_master WHERE tbl_name IN ('reservations','reservation_tables') AND sql IS NOT NULL")]
db.executescript("BEGIN;\n"+mod.build(schema)+"COMMIT;")
assert db.execute("SELECT party_size FROM reservations WHERE id='fixture'").fetchone()[0]==8
assert db.execute("SELECT table_id FROM reservation_tables WHERE reservation_id='fixture'").fetchone()[0]==1
assert [tuple(r) for r in db.execute("SELECT id,capacity FROM dining_tables WHERE is_active=1 ORDER BY id")]==[(1,4),(2,2),(3,4),(4,4),(5,4),(6,4),(7,2)]
db.execute("INSERT INTO reservations(id,confirmation_code,guest_name,phone,party_size,reservation_date,start_time,duration_minutes,end_time,end_date,source) VALUES ('large','TEST2','Synthetic','0000000',36,'2027-01-03','20:15',105,'22:00','2027-01-03','phone')")
assert db.execute("SELECT party_size FROM reservations WHERE id='large'").fetchone()[0]==36
assert not list(db.execute("PRAGMA foreign_key_check"))
assert len(list(db.execute("SELECT name FROM sqlite_master WHERE type='trigger' AND tbl_name IN ('reservations','reservation_tables')")))==7
print("PASS: retained reservations and assignments, 24 seats, party 36, late seating, foreign keys and seven triggers.")
