import { useContext } from 'react';
import {SurfApiClientContext} from "@/contexts/SurfApiClientContext";

export const useAxiosApiClient = () => {
    const { apiClient } = useContext(SurfApiClientContext);
    return apiClient;
};

export const useAxiosCimApiClient = () => {
    const { cimApiClient } = useContext(SurfApiClientContext);
    return cimApiClient;
};
