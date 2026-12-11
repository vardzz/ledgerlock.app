-- 005_tx_type_accounting.sql: Extend tx_type enum with asset, liability, and equity

alter type public.tx_type add value if not exists 'asset';
alter type public.tx_type add value if not exists 'liability';
alter type public.tx_type add value if not exists 'equity';
