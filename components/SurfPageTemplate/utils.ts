import { EuiSideNavItemType } from '@elastic/eui';
import { PATH_START } from '@orchestrator-ui/orchestrator-ui-components';

export const getFirstHref = (menuItem: EuiSideNavItemType<object>): string => {
    if (menuItem?.items && menuItem?.items.length > 0) {
        for (const item of menuItem.items) {
            const href = getFirstHref(item);
            if (href) {
                return href;
            }
        }
    } else if (menuItem?.href) {
        return menuItem.href;
    }

    return PATH_START;
};
