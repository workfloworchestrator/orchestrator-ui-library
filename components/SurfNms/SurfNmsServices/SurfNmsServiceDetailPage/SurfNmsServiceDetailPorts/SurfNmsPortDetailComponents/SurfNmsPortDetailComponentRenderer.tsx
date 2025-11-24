import React from 'react';

import type { NmsNestedPortComponent } from '../types';
import { NmsNestedPortComponentType } from '../types';
import { SurfNmsPortDetailContainer } from './SurfNmsPortDetailContainer';
import { SurfNmsPortDetailPortCard } from './SurfNmsPortDetailPortCard';

export interface SurfNmsPortDetailComponentProps {
    nmsNestedPortComponent: NmsNestedPortComponent;
    children?: React.ReactNode;
}

export const SurfNmsPortDetailComponentRenderer = ({
    nmsNestedPortComponent,
}: SurfNmsPortDetailComponentProps) => {
    const renderNestedComponents = () => {
        return nmsNestedPortComponent.nestedComponents.map(
            (nestedComponent, index) => (
                <SurfNmsPortDetailComponentRenderer
                    key={index}
                    nmsNestedPortComponent={nestedComponent}
                />
            ),
        );
    };

    switch (nmsNestedPortComponent.componentProps.type) {
        case NmsNestedPortComponentType.CONTAINER:
            return (
                <SurfNmsPortDetailContainer
                    {...nmsNestedPortComponent.componentProps}
                >
                    {renderNestedComponents()}
                </SurfNmsPortDetailContainer>
            );
        case NmsNestedPortComponentType.PORT_CARD:
            return (
                <SurfNmsPortDetailPortCard
                    {...nmsNestedPortComponent.componentProps}
                >
                    {renderNestedComponents()}
                </SurfNmsPortDetailPortCard>
            );
        default:
            return <>{renderNestedComponents()}</>;
    }
};
