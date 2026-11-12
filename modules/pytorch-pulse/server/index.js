const fixture = require('./fixture');

const STORAGE_KEY = 'pytorch-pulse/overview.json';

/**
 * @param {import('express').Router} router
 * @param {import('@shared/server/module-context').ModuleContext} context
 */
module.exports = function registerRoutes(router, context) {
  const { storage } = context;

  /**
   * @openapi
   * /api/modules/pytorch-pulse/overview:
   *   get:
   *     tags: [PyTorch]
   *     summary: Get the read-only PyTorch operational workspace snapshot
   *     responses:
   *       200:
   *         description: The current pre-computed PyTorch workspace snapshot
   *       404:
   *         description: The PyTorch workspace has not been connected to a data publisher
   */
  router.get('/overview', async function(req, res) {
    const stored = await storage.readFromStorage(STORAGE_KEY);
    if (stored && typeof stored === 'object') {
      return res.json({ ...stored, meta: { ...(stored.meta || {}), demo: false } });
    }

    if (process.env.DEMO_MODE === 'true') {
      return res.json(fixture);
    }

    return res.status(404).json({
      error: 'No PyTorch workspace snapshot has been published yet.',
      storageKey: STORAGE_KEY,
    });
  });
};
