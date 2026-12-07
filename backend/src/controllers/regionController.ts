import { NextFunction, Request, Response } from 'express';
import { getRegionsGeoJSON } from '../services/regionService';

export async function getRegions(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await getRegionsGeoJSON();
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.json(data);
  } catch (err) {
    next(err);
  }
}
