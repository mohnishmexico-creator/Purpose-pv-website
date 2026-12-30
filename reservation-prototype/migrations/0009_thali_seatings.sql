DROP TRIGGER IF EXISTS enforce_thursday_thali_hourly_limit;
DROP TRIGGER IF EXISTS enforce_thursday_thali_limit_on_update;
-- Existing bookings remain intact; off-slot bookings consume the preceding seating.
CREATE TRIGGER enforce_thursday_thali_hourly_limit
BEFORE INSERT ON reservations
WHEN NEW.status IN ('requested','confirmed','seated') AND NEW.thali_count > 0

BEGIN
 SELECT CASE WHEN CAST(strftime('%w',NEW.reservation_date) AS INTEGER)<>4 OR NEW.start_time NOT IN ('17:00','19:00','21:00') OR (NEW.reservation_date='2026-12-31' AND NEW.start_time<>'17:00') THEN RAISE(ABORT,'THALI_SEATING_TIME') END;
 SELECT CASE WHEN COALESCE((SELECT SUM(thali_count) FROM reservations WHERE reservation_date=NEW.reservation_date
 AND status IN ('requested','confirmed','seated')
 AND start_time >= NEW.start_time
 AND start_time < CASE WHEN NEW.reservation_date='2026-12-31' THEN '22:00' WHEN NEW.start_time='17:00' THEN '19:00' WHEN NEW.start_time='19:00' THEN '21:00' ELSE '22:00' END
 ),0)+NEW.thali_count>12 THEN RAISE(ABORT,'THALI_HOURLY_LIMIT') END;
END;
CREATE TRIGGER enforce_thursday_thali_limit_on_update
BEFORE UPDATE OF status, thali_count, reservation_date, start_time ON reservations
WHEN NEW.status IN ('requested','confirmed','seated') AND NEW.thali_count > 0
 AND NOT (OLD.status IN ('requested','confirmed','seated') AND NEW.reservation_date=OLD.reservation_date AND NEW.start_time=OLD.start_time AND NEW.thali_count<=OLD.thali_count)
BEGIN
 SELECT CASE WHEN CAST(strftime('%w',NEW.reservation_date) AS INTEGER)<>4 OR NEW.start_time NOT IN ('17:00','19:00','21:00') OR (NEW.reservation_date='2026-12-31' AND NEW.start_time<>'17:00') THEN RAISE(ABORT,'THALI_SEATING_TIME') END;
 SELECT CASE WHEN COALESCE((SELECT SUM(thali_count) FROM reservations WHERE reservation_date=NEW.reservation_date
 AND status IN ('requested','confirmed','seated')
 AND start_time >= NEW.start_time
 AND start_time < CASE WHEN NEW.reservation_date='2026-12-31' THEN '22:00' WHEN NEW.start_time='17:00' THEN '19:00' WHEN NEW.start_time='19:00' THEN '21:00' ELSE '22:00' END
 AND id<>NEW.id),0)+NEW.thali_count>12 THEN RAISE(ABORT,'THALI_HOURLY_LIMIT') END;
END;
