-- CreateIndex
-- Index utilisés par l'historique de commandes client et le dashboard admin
-- (tri/filtre par date, par statut, par statut de paiement).
CREATE INDEX "orders_userId_createdAt_idx" ON "orders"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "orders_status_createdAt_idx" ON "orders"("status", "createdAt");

-- CreateIndex
CREATE INDEX "orders_paymentStatus_createdAt_idx" ON "orders"("paymentStatus", "createdAt");

-- CreateIndex
CREATE INDEX "orders_createdAt_idx" ON "orders"("createdAt");

-- CreateIndex
-- Utilisé par GET /api/payment/mobile-money?reference=... pour retrouver
-- la commande associée à une référence de paiement.
CREATE INDEX "orders_paymentRef_idx" ON "orders"("paymentRef");

-- CreateIndex
CREATE INDEX "orders_mobileMoneyRef_idx" ON "orders"("mobileMoneyRef");
