import { FC, ReactNode } from 'react';

export type SurfPortSubscriptionWrapperProps = {
    title: string;
    children: ReactNode;
};

// todo: call it RecursiceSubscriptionWrapper
export const SurfPortSubscriptionWrapper: FC<
    SurfPortSubscriptionWrapperProps
> = ({ title, children }) => {
    return (
        <div>
            <div>{title}</div>
            {children}
        </div>
    );
};
