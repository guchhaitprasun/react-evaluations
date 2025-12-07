/**
 * Database Service - SQLite Database Manager
 * Handles all CRUD operations for the application
 * Similar to Core Data Manager in iOS
 */

import SQLite, {SQLiteDatabase} from 'react-native-sqlite-storage';
import {Conversion} from '../models/Conversion';
import {Currency} from '../models/Currency';

// Enable debugging in development
SQLite.DEBUG(true);
SQLite.enablePromise(true);

class DatabaseService {
  private database: SQLiteDatabase | null = null;
  private readonly DB_NAME = 'CurrencyConverter.db';

  /**
   * Initialize database connection and create tables
   * Called when app starts
   */
  async initDatabase(): Promise<void> {
    try {
      // Open database connection (creates DB if doesn't exist)
      this.database = await SQLite.openDatabase({
        name: this.DB_NAME,
        location: 'default', // iOS: Library/LocalDatabase, Android: /data/data/
      });

      console.log('Database opened successfully');

      // Create tables if they don't exist
      await this.createTables();
    } catch (error) {
      console.error('Database initialization error:', error);
      throw error;
    }
  }

  /**
   * Create database tables
   * - conversions: Stores conversion history
   * - currencies: Stores available currencies (bonus feature)
   */
  private async createTables(): Promise<void> {
    if (!this.database) {
      throw new Error('Database not initialized');
    }

    // Create conversions table
    await this.database.executeSql(`
      CREATE TABLE IF NOT EXISTS conversions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sourceCurrencyCode TEXT NOT NULL,
        sourceAmount REAL NOT NULL,
        timestamp INTEGER NOT NULL,
        conversions TEXT NOT NULL
      );
    `);

    // Create currencies table (for bonus feature - add/delete currencies)
    await this.database.executeSql(`
      CREATE TABLE IF NOT EXISTS currencies (
        id TEXT PRIMARY KEY,
        code TEXT NOT NULL,
        symbol TEXT NOT NULL,
        name TEXT NOT NULL,
        exchangeRateToINR REAL NOT NULL,
        isActive INTEGER NOT NULL DEFAULT 1
      );
    `);

    console.log('Tables created successfully');
  }

  /**
   * CREATE - Insert a new conversion record
   * @param conversion - Conversion object to insert
   * @returns inserted conversion with ID
   */
  async insertConversion(conversion: Conversion): Promise<Conversion> {
    if (!this.database) {
      throw new Error('Database not initialized');
    }

    try {
      const result = await this.database.executeSql(
        `INSERT INTO conversions (sourceCurrencyCode, sourceAmount, timestamp, conversions)
         VALUES (?, ?, ?, ?);`,
        [
          conversion.sourceCurrencyCode,
          conversion.sourceAmount,
          conversion.timestamp,
          conversion.conversions,
        ]
      );

      // Get the inserted ID
      const insertedId = result[0].insertId;
      
      return {
        ...conversion,
        id: insertedId,
      };
    } catch (error) {
      console.error('Error inserting conversion:', error);
      throw error;
    }
  }

  /**
   * READ - Get all conversion records
   * @returns array of all conversions ordered by timestamp (newest first)
   */
  async getAllConversions(): Promise<Conversion[]> {
    if (!this.database) {
      throw new Error('Database not initialized');
    }

    try {
      const results = await this.database.executeSql(
        `SELECT * FROM conversions ORDER BY timestamp DESC;`
      );

      const conversions: Conversion[] = [];
      const rows = results[0].rows;

      // Convert SQLite result set to array of objects
      for (let i = 0; i < rows.length; i++) {
        const row = rows.item(i);
        conversions.push({
          id: row.id,
          sourceCurrencyCode: row.sourceCurrencyCode,
          sourceAmount: row.sourceAmount,
          timestamp: row.timestamp,
          conversions: row.conversions,
        });
      }

      return conversions;
    } catch (error) {
      console.error('Error fetching conversions:', error);
      throw error;
    }
  }

  /**
   * READ - Get single conversion by ID
   * @param id - Conversion ID
   * @returns conversion or null if not found
   */
  async getConversionById(id: number): Promise<Conversion | null> {
    if (!this.database) {
      throw new Error('Database not initialized');
    }

    try {
      const results = await this.database.executeSql(
        `SELECT * FROM conversions WHERE id = ?;`,
        [id]
      );

      if (results[0].rows.length > 0) {
        const row = results[0].rows.item(0);
        return {
          id: row.id,
          sourceCurrencyCode: row.sourceCurrencyCode,
          sourceAmount: row.sourceAmount,
          timestamp: row.timestamp,
          conversions: row.conversions,
        };
      }

      return null;
    } catch (error) {
      console.error('Error fetching conversion by ID:', error);
      throw error;
    }
  }

  /**
   * UPDATE - Update an existing conversion (rarely used, but included for CRUD completeness)
   * @param conversion - Conversion with ID to update
   */
  async updateConversion(conversion: Conversion): Promise<void> {
    if (!this.database || !conversion.id) {
      throw new Error('Database not initialized or conversion ID missing');
    }

    try {
      await this.database.executeSql(
        `UPDATE conversions 
         SET sourceCurrencyCode = ?, sourceAmount = ?, timestamp = ?, conversions = ?
         WHERE id = ?;`,
        [
          conversion.sourceCurrencyCode,
          conversion.sourceAmount,
          conversion.timestamp,
          conversion.conversions,
          conversion.id,
        ]
      );
    } catch (error) {
      console.error('Error updating conversion:', error);
      throw error;
    }
  }

  /**
   * DELETE - Delete a conversion by ID
   * @param id - Conversion ID to delete
   */
  async deleteConversion(id: number): Promise<void> {
    if (!this.database) {
      throw new Error('Database not initialized');
    }

    try {
      await this.database.executeSql(
        `DELETE FROM conversions WHERE id = ?;`,
        [id]
      );
    } catch (error) {
      console.error('Error deleting conversion:', error);
      throw error;
    }
  }

  /**
   * DELETE - Clear all conversion history
   */
  async clearAllConversions(): Promise<void> {
    if (!this.database) {
      throw new Error('Database not initialized');
    }

    try {
      await this.database.executeSql(`DELETE FROM conversions;`);
    } catch (error) {
      console.error('Error clearing conversions:', error);
      throw error;
    }
  }

  /**
   * BONUS FEATURE - Currency Management
   */

  /**
   * INSERT or UPDATE currencies (bulk operation)
   * Used to initialize currencies on first launch
   */
  async upsertCurrencies(currencies: Currency[]): Promise<void> {
    if (!this.database) {
      throw new Error('Database not initialized');
    }

    try {
      // Use transaction for bulk operation
      await this.database.transaction(async (tx) => {
        for (const currency of currencies) {
          await tx.executeSql(
            `INSERT OR REPLACE INTO currencies (id, code, symbol, name, exchangeRateToINR, isActive)
             VALUES (?, ?, ?, ?, ?, ?);`,
            [
              currency.id,
              currency.code,
              currency.symbol,
              currency.name,
              currency.exchangeRateToINR,
              currency.isActive ? 1 : 0,
            ]
          );
        }
      });
    } catch (error) {
      console.error('Error upserting currencies:', error);
      throw error;
    }
  }

  /**
   * Get all active currencies
   */
  async getActiveCurrencies(): Promise<Currency[]> {
    if (!this.database) {
      throw new Error('Database not initialized');
    }

    try {
      const results = await this.database.executeSql(
        `SELECT * FROM currencies WHERE isActive = 1 ORDER BY code;`
      );

      const currencies: Currency[] = [];
      const rows = results[0].rows;

      for (let i = 0; i < rows.length; i++) {
        const row = rows.item(i);
        currencies.push({
          id: row.id,
          code: row.code,
          symbol: row.symbol,
          name: row.name,
          exchangeRateToINR: row.exchangeRateToINR,
          isActive: row.isActive === 1,
        });
      }

      return currencies;
    } catch (error) {
      console.error('Error fetching currencies:', error);
      throw error;
    }
  }

  /**
   * Delete/Deactivate a currency
   */
  async deleteCurrency(id: string): Promise<void> {
    if (!this.database) {
      throw new Error('Database not initialized');
    }

    try {
      await this.database.executeSql(
        `UPDATE currencies SET isActive = 0 WHERE id = ?;`,
        [id]
      );
    } catch (error) {
      console.error('Error deleting currency:', error);
      throw error;
    }
  }

  /**
   * Close database connection
   * Call when app is closing
   */
  async closeDatabase(): Promise<void> {
    if (this.database) {
      await this.database.close();
      console.log('Database closed');
      this.database = null;
    }
  }
}

// Export singleton instance
export default new DatabaseService();