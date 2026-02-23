import { SubscriptionDetail } from '@orchestrator-ui/orchestrator-ui-components';

import { ProductTag } from '@/types';

export const portStatusProducts: ProductTag[] = [
    ProductTag.SP,
    ProductTag.SPNL,
    ProductTag.AGGSP,
    ProductTag.AGGSPNL,
    ProductTag.MSC,
    ProductTag.MSCNL,
];

export const hasPortStatus = (subscriptionDetail: SubscriptionDetail) =>
    portStatusProducts.includes(subscriptionDetail.product.tag as ProductTag);
