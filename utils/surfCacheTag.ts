import { CacheTag } from '@orchestrator-ui/orchestrator-ui-components';

export const getSurfCacheTag = (type: string, id?: string): CacheTag[] => {
    // @ts-expect-error to be able to use other tags then CacheTagType
    const cacheTag: CacheTag = { type };
    if (id) {
        cacheTag.id = id;
    }
    return [cacheTag];
};
