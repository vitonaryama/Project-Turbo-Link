-- ============================================================
-- FIX: Subscription status data lama (dibuat sebelum patch)
-- 
-- Problem: subscription lama dibuat dengan status='active'
-- padahal bill-nya masih 'unpaid'
--
-- Rule yang benar:
--   subscription.status = 'active'  HANYA jika ada bill 'paid'
--   subscription.status = 'pending' jika semua bill masih 'unpaid'
--   subscription.status = 'cancelled' tidak diubah
-- ============================================================

-- 1. Tampilkan data bermasalah dulu (diagnosis)
SELECT 
    s.id AS subscription_id,
    s.status AS sub_status,
    b.id AS bill_id,
    b.status AS bill_status,
    p.name AS package_name
FROM subscriptions s
LEFT JOIN bills b ON b.subscription_id = s.id
LEFT JOIN packages p ON p.id = s.package_id
WHERE s.status = 'active'
  AND b.status = 'unpaid';

-- 2. Fix: ubah subscription 'active' menjadi 'pending'
--    jika tidak memiliki satu pun bill 'paid'
UPDATE subscriptions s
SET s.status = 'pending'
WHERE s.status = 'active'
  AND NOT EXISTS (
      SELECT 1 FROM bills b
      WHERE b.subscription_id = s.id
        AND b.status = 'paid'
  );

-- 3. Verifikasi setelah fix
SELECT 
    s.id AS subscription_id,
    s.status AS sub_status,
    COUNT(b.id) AS total_bills,
    SUM(CASE WHEN b.status = 'paid' THEN 1 ELSE 0 END) AS paid_bills,
    SUM(CASE WHEN b.status = 'unpaid' THEN 1 ELSE 0 END) AS unpaid_bills
FROM subscriptions s
LEFT JOIN bills b ON b.subscription_id = s.id
GROUP BY s.id, s.status
ORDER BY s.id;
