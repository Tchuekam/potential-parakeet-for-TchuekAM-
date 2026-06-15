/**
 * @license
 * Copyright 2025 TchuekamLR (tchuekamlr.com)
 * SPDX-License-Identifier: Apache-2.0
 */

import { getPlatformServices } from '@/common/platform';

/**
 * Returns baseName unchanged in release builds, or baseName + '-dev' in dev builds.
 * When TCHUEKAMLR_MULTI_INSTANCE=1, appends '-2' to isolate the second dev instance.
 * Used to isolate symlink and directory names between environments.
 *
 * @example
 * getEnvAwareName('.tchuekamlr')        // release → '.tchuekamlr',        dev → '.tchuekamlr-dev'
 * getEnvAwareName('.tchuekamlr-config') // release → '.tchuekamlr-config', dev → '.tchuekamlr-config-dev'
 * // with TCHUEKAMLR_MULTI_INSTANCE=1:  dev → '.tchuekamlr-dev-2'
 */
export function getEnvAwareName(baseName: string): string {
  if (getPlatformServices().paths.isPackaged() === true) return baseName;
  const suffix = process.env.TCHUEKAMLR_MULTI_INSTANCE === '1' ? '-dev-2' : '-dev';
  return `${baseName}${suffix}`;
}
