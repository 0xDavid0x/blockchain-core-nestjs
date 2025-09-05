-- Initialize blockchain_core database
-- This script runs when the PostgreSQL container starts for the first time

-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "btree_gin";

-- Create indexes for better performance
-- These will be created by TypeORM, but we can add some additional ones here

-- Create a function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Note: Indexes will be created by TypeORM when tables are created
-- These are additional indexes that can be created after tables exist

-- Create materialized view for address balances (updated periodically)
CREATE MATERIALIZED VIEW IF NOT EXISTS address_balances AS
SELECT 
    network,
    address,
    SUM(CASE WHEN type = 'output' THEN value ELSE -value END) as balance,
    COUNT(DISTINCT transaction_id) as transaction_count,
    MIN(first_seen) as first_seen,
    MAX(last_seen) as last_seen
FROM addresses
GROUP BY network, address
HAVING SUM(CASE WHEN type = 'output' THEN value ELSE -value END) > 0;

-- Create index on materialized view
CREATE UNIQUE INDEX IF NOT EXISTS idx_address_balances_network_address ON address_balances(network, address);

-- Create function to refresh address balances
CREATE OR REPLACE FUNCTION refresh_address_balances()
RETURNS void AS $$
BEGIN
    REFRESH MATERIALIZED VIEW CONCURRENTLY address_balances;
END;
$$ LANGUAGE plpgsql;

-- Create a function to get address balance
CREATE OR REPLACE FUNCTION get_address_balance(p_network TEXT, p_address TEXT)
RETURNS TABLE(
    balance DECIMAL,
    transaction_count BIGINT,
    first_seen TIMESTAMP,
    last_seen TIMESTAMP
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ab.balance,
        ab.transaction_count,
        ab.first_seen,
        ab.last_seen
    FROM address_balances ab
    WHERE ab.network = p_network AND ab.address = p_address;
END;
$$ LANGUAGE plpgsql;

-- Create a function to get top addresses
CREATE OR REPLACE FUNCTION get_top_addresses(
    p_network TEXT DEFAULT NULL,
    p_limit INTEGER DEFAULT 100,
    p_sort_by TEXT DEFAULT 'balance'
)
RETURNS TABLE(
    network TEXT,
    address TEXT,
    balance DECIMAL,
    transaction_count BIGINT,
    first_seen TIMESTAMP,
    last_seen TIMESTAMP
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ab.network,
        ab.address,
        ab.balance,
        ab.transaction_count,
        ab.first_seen,
        ab.last_seen
    FROM address_balances ab
    WHERE (p_network IS NULL OR ab.network = p_network)
    ORDER BY 
        CASE WHEN p_sort_by = 'balance' THEN ab.balance END DESC,
        CASE WHEN p_sort_by = 'transaction_count' THEN ab.transaction_count END DESC
    LIMIT p_limit;
END;
$$ LANGUAGE plpgsql;

-- Create a function to get blockchain statistics
CREATE OR REPLACE FUNCTION get_blockchain_stats(p_network TEXT DEFAULT NULL)
RETURNS TABLE(
    total_blocks BIGINT,
    total_transactions BIGINT,
    total_addresses BIGINT,
    total_value DECIMAL,
    latest_block_height BIGINT,
    latest_block_hash TEXT,
    latest_block_timestamp TIMESTAMP
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(DISTINCT b.id) as total_blocks,
        COUNT(DISTINCT t.id) as total_transactions,
        COUNT(DISTINCT a.address) as total_addresses,
        COALESCE(SUM(t.value), 0) as total_value,
        MAX(b.height) as latest_block_height,
        (SELECT hash FROM blocks WHERE network = COALESCE(p_network, b.network) ORDER BY height DESC LIMIT 1) as latest_block_hash,
        (SELECT timestamp FROM blocks WHERE network = COALESCE(p_network, b.network) ORDER BY height DESC LIMIT 1) as latest_block_timestamp
    FROM blocks b
    LEFT JOIN transactions t ON t.block_id = b.id
    LEFT JOIN addresses a ON a.transaction_id = t.id
    WHERE (p_network IS NULL OR b.network = p_network);
END;
$$ LANGUAGE plpgsql;

-- Grant permissions
GRANT USAGE ON SCHEMA public TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO postgres;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO postgres;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO postgres;
