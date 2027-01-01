-- Pooled guest capacity. Existing bookings and assignments are preserved.
DROP TRIGGER IF EXISTS prevent_online_unresolved_seating;
CREATE TRIGGER IF NOT EXISTS enforce_pooled_capacity_insert
BEFORE INSERT ON reservations
WHEN NEW.status IN ('requested','confirmed','seated') AND
 NEW.party_size + COALESCE((SELECT SUM(party_size) FROM reservations
 WHERE status IN ('requested','confirmed','seated')
 AND (reservation_date || 'T' || start_time) < (NEW.end_date || 'T' || NEW.end_time)
 AND (end_date || 'T' || end_time) > (NEW.reservation_date || 'T' || NEW.start_time)),0) > 32
BEGIN SELECT RAISE(ABORT,'SEATING_CAPACITY'); END;
CREATE TRIGGER IF NOT EXISTS enforce_pooled_capacity_update
BEFORE UPDATE OF party_size,reservation_date,start_time,end_date,end_time,status ON reservations
WHEN NEW.status IN ('requested','confirmed','seated')
 AND (OLD.status NOT IN ('requested','confirmed','seated') OR NEW.party_size>OLD.party_size OR NEW.reservation_date<>OLD.reservation_date OR NEW.start_time<>OLD.start_time OR NEW.end_date<>OLD.end_date OR NEW.end_time<>OLD.end_time)
 AND NEW.party_size + COALESCE((SELECT SUM(party_size) FROM reservations
 WHERE id<>OLD.id AND status IN ('requested','confirmed','seated')
 AND (reservation_date || 'T' || start_time) < (NEW.end_date || 'T' || NEW.end_time)
 AND (end_date || 'T' || end_time) > (NEW.reservation_date || 'T' || NEW.start_time)),0) > 32
BEGIN SELECT RAISE(ABORT,'SEATING_CAPACITY'); END;
