export const getFirstIpWithPrefixFromString = (str: string) => {
    const ipRegex = /\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\/\d{1,3}/;
    return str.match(ipRegex)?.[0];
};
