-- supabase/migrations/20260604000000_funnel_offers_deliverable.sql
-- Entregable post-pago de una oferta. El webhook de Stripe (app/api/webhooks/stripe)
-- lo manda al comprador por Telegram en checkout.session.completed, justo antes de
-- ascendOnPurchase. Null = oferta sin entregable (no se manda nada, sigue ascensión).
--
-- Diseño: 1 URL por offer (caso PDF, Notion público, Loom, etc.). Si en el futuro
-- hay multi-entregable (PDF + Notion + Loom + comunidad), evoluciona a jsonb.
-- Mientras no haga falta, no. Idempotente: add column if not exists.

alter table public.offers add column if not exists deliverable_url text;

comment on column public.offers.deliverable_url is
  'URL pública (https) del entregable post-pago. El webhook Stripe la manda al comprador por Telegram al confirmar la compra. Null = oferta sin entregable.';
