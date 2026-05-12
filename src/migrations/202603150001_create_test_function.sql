CREATE SCHEMA IF NOT EXISTS dbo;

CREATE OR REPLACE FUNCTION dbo.usp_test_function()
RETURNS TABLE(id bigint)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY SELECT c.id FROM dbo.collaborators c LIMIT 100;
END;
$$;
