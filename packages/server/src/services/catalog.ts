/**
 * Unified product catalog service.
 * Syncs products across ACP (OpenAI catalog) and UCP (.well-known discovery).
 *
 * TODO: Implement OpenAI catalog submission API
 * TODO: Implement product feed generation
 */

export class CatalogService {
  async syncToAcp(_merchantId: string, _products: any[]): Promise<void> {
    // TODO: Submit product feed to OpenAI's ACP catalog
    console.log('ACP catalog sync: not yet implemented');
  }

  async syncToUcp(_merchantId: string, _products: any[]): Promise<void> {
    // UCP uses .well-known discovery — products served directly via API
    console.log('UCP catalog: products available via /ucp/:merchantId/products');
  }
}

export const catalogService = new CatalogService();
