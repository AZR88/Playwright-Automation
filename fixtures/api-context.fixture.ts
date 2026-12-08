import { test as base, request, APIRequestContext } from '@playwright/test';
import fs from 'fs';
import path from 'path';

type ApiFixtures = {
  authRequest: APIRequestContext;
};

interface LocalStorageEntry {
  name: string;
  value: string;
}

interface OriginEntry {
  origin: string;
  localStorage: LocalStorageEntry[];
}

interface StorageStateData {
  origins: OriginEntry[];
}

export const test = base.extend<ApiFixtures>({
  // eslint-disable-next-line no-empty-pattern
  authRequest: async ({}, use) => {
    const authFilePath = path.resolve('playwright/.auth/chromium.json');
    if (!fs.existsSync(authFilePath)) {
      throw new Error('File storageState tidak ditemukan. Jalankan setup auth terlebih dahulu.');
    }

    const rawData = fs.readFileSync(authFilePath, 'utf-8');
    const authData = JSON.parse(rawData) as StorageStateData;
    let extractedToken = '';

    for (const origin of authData.origins) {
      const tokenItem = origin.localStorage.find(
        (item) => item.name === 'jwtToken' || item.name === 'jwt',
      );
      if (tokenItem) {
        extractedToken = tokenItem.value.replace(/(^"|"$)/g, '');
        break;
      }
    }

    if (!extractedToken) {
      throw new Error('Token autentikasi tidak ditemukan di dalam storageState JSON.');
    }

    const apiContext = await request.newContext({
      extraHTTPHeaders: {
        Authorization: `Token ${extractedToken}`,
        Accept: 'application/json',
      },
    });

    await use(apiContext);
    await apiContext.dispose();
  },
});