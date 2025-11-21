const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

router.get('/database', async (req, res) => {
  try {
    const db = mongoose.connection.db;
    
    if (!db) {
      return res.status(503).json({
        status: 'error',
        message: 'Database not connected',
        timestamp: new Date().toISOString()
      });
    }

    // Get database stats
    const adminDb = db.admin();
    const serverStatus = await adminDb.serverStatus();
    const dbStats = await db.stats();
    
    // Get collection stats
    const collections = await db.listCollections().toArray();
    const collectionStats = {};
    
    for (const collection of collections) {
      const coll = db.collection(collection.name);
      const stats = await coll.stats();
      collectionStats[collection.name] = {
        count: stats.count,
        size: stats.size,
        avgObjSize: stats.avgObjSize,
        storageSize: stats.storageSize
      };
    }

    res.status(200).json({
      status: 'success',
      data: {
        connection: {
          readyState: mongoose.connection.readyState,
          host: mongoose.connection.host,
          port: mongoose.connection.port,
          name: mongoose.connection.name,
          connected: mongoose.connection.readyState === 1
        },
        server: {
          version: serverStatus.version,
          host: serverStatus.host,
          process: serverStatus.process,
          uptime: serverStatus.uptime,
          connections: serverStatus.connections
        },
        database: {
          name: dbStats.db,
          collections: dbStats.collections,
          objects: dbStats.objects,
          avgObjSize: dbStats.avgObjSize,
          dataSize: dbStats.dataSize,
          storageSize: dbStats.storageSize,
          indexSize: dbStats.indexSize,
          indexes: dbStats.indexes
        },
        collections: collectionStats,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to get database health status',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

module.exports = router;