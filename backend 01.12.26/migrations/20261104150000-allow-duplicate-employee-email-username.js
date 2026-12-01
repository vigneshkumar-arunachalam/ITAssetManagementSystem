'use strict';

const tablesAndColumns = [
  { table: 'EmployeeMasters', columns: ['email', 'username'] },
  { table: 'UserLogins', columns: ['username'] }
];

module.exports = {
  async up(queryInterface) {
    for (const { table, columns } of tablesAndColumns) {
      await queryInterface.sequelize.query(`
        DECLARE @tableName sysname = :tableName;
        DECLARE @columns TABLE (name sysname);
        ${columns.map((column) => `INSERT INTO @columns (name) VALUES (N'${column}');`).join('\n')}

        DECLARE @schemaName sysname;
        DECLARE @indexName sysname;
        DECLARE @constraintName sysname;
        DECLARE @sql nvarchar(max);

        DECLARE uniqueIndexes CURSOR LOCAL FAST_FORWARD FOR
          SELECT
            s.name,
            t.name,
            i.name,
            kc.name
          FROM sys.tables t
          JOIN sys.schemas s ON s.schema_id = t.schema_id
          JOIN sys.indexes i ON i.object_id = t.object_id
          LEFT JOIN sys.key_constraints kc
            ON kc.parent_object_id = i.object_id AND kc.unique_index_id = i.index_id
          WHERE t.name = @tableName
            AND i.is_unique = 1
            AND i.is_primary_key = 0
            AND (
              SELECT COUNT(*)
              FROM sys.index_columns ic
              WHERE ic.object_id = i.object_id
                AND ic.index_id = i.index_id
                AND ic.key_ordinal > 0
            ) = 1
            AND EXISTS (
              SELECT 1
              FROM sys.index_columns ic
              JOIN sys.columns c ON c.object_id = ic.object_id AND c.column_id = ic.column_id
              JOIN @columns targetColumn ON targetColumn.name = c.name
              WHERE ic.object_id = i.object_id
                AND ic.index_id = i.index_id
                AND ic.key_ordinal > 0
            );

        OPEN uniqueIndexes;
        FETCH NEXT FROM uniqueIndexes INTO @schemaName, @tableName, @indexName, @constraintName;
        WHILE @@FETCH_STATUS = 0
        BEGIN
          IF @constraintName IS NOT NULL
            SET @sql = N'ALTER TABLE ' + QUOTENAME(@schemaName) + N'.' + QUOTENAME(@tableName)
              + N' DROP CONSTRAINT ' + QUOTENAME(@constraintName);
          ELSE
            SET @sql = N'DROP INDEX ' + QUOTENAME(@indexName) + N' ON '
              + QUOTENAME(@schemaName) + N'.' + QUOTENAME(@tableName);

          EXEC sp_executesql @sql;
          FETCH NEXT FROM uniqueIndexes INTO @schemaName, @tableName, @indexName, @constraintName;
        END;

        CLOSE uniqueIndexes;
        DEALLOCATE uniqueIndexes;
      `, { replacements: { tableName: table } });
    }
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query(`
      IF OBJECT_ID(N'dbo.EmployeeMasters', N'U') IS NOT NULL
      BEGIN
        ALTER TABLE dbo.EmployeeMasters ADD CONSTRAINT UQ_EmployeeMasters_email UNIQUE (email);
        ALTER TABLE dbo.EmployeeMasters ADD CONSTRAINT UQ_EmployeeMasters_username UNIQUE (username);
      END;

      IF OBJECT_ID(N'dbo.UserLogins', N'U') IS NOT NULL
        ALTER TABLE dbo.UserLogins ADD CONSTRAINT UQ_UserLogins_username UNIQUE (username);
    `);
  }
};
