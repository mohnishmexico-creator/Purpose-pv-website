-- Remove obsolete thali-specific restrictions without changing any bookings.
DROP TRIGGER IF EXISTS enforce_thursday_thali_hourly_limit;
DROP TRIGGER IF EXISTS enforce_thursday_thali_limit_on_update;
