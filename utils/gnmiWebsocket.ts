export const isGnmiWebsocketEnabled = (gnmiWebsocketUrl: string): boolean =>
    Boolean(gnmiWebsocketUrl) && gnmiWebsocketUrl !== 'DISABLED';
