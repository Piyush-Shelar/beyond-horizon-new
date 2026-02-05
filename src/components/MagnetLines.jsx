import { useRef, useLayoutEffect, useState } from "react";
import React from 'react';

const MagnetLines = ({
    rows = 9,
    columns = 9,
    containerSize = "80vmin",
    lineColor = "#efefef",
    lineWidth = "1vmin",
    lineHeight = "6vmin",
    baseAngle = -10,
    style = {}
}) => {
    const containerRef = useRef(null);
    const [windowWidth, setWindowWidth] = useState(window.innerWidth);

    useLayoutEffect(() => {
        const handleResize = () => setWindowWidth(window.innerWidth);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useLayoutEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const items = container.querySelectorAll("span");

        const onPointerMove = (e) => {
            const x = e.clientX;
            const y = e.clientY;

            items.forEach((item) => {
                const rect = item.getBoundingClientRect();
                const centerX = rect.x + rect.width / 2;
                const centerY = rect.y + rect.height / 2;

                const b = x - centerX;
                const a = y - centerY;
                const rad = Math.atan2(a, b);
                const deg = (rad * 180) / Math.PI;

                item.style.setProperty("--rotate", `${deg}deg`);
            });
        };

        window.addEventListener("pointermove", onPointerMove);

        if (items.length) {
            const middleItem = items[Math.floor(items.length / 2)];
            const rect = middleItem.getBoundingClientRect();
            const centerX = rect.x + rect.width / 2;
            const centerY = rect.y + rect.height / 2;

            items.forEach((item) => {
                const itemRect = item.getBoundingClientRect();
                const itemCenterX = itemRect.x + itemRect.width / 2;
                const itemCenterY = itemRect.y + itemRect.height / 2;

                const b = centerX - itemCenterX;
                const a = centerY - itemCenterY;
                const rad = Math.atan2(a, b);
                const deg = (rad * 180) / Math.PI;
                item.style.setProperty("--rotate", `${deg}deg`);
            });
        }

        return () => {
            window.removeEventListener("pointermove", onPointerMove);
        };
    }, [windowWidth, rows, columns]);

    const totalItems = rows * columns;
    const spans = Array.from({ length: totalItems }, (_, i) => (
        <span
            key={i}
            className="block origin-center"
            style={{
                backgroundColor: lineColor,
                width: lineWidth,
                height: lineHeight,
                transform: `rotate(var(--rotate, ${baseAngle}deg))`,
                willChange: "transform",
            }}
        />
    ));

    return (
        <div
            ref={containerRef}
            className="grid place-items-center"
            style={{
                gridTemplateColumns: `repeat(${columns}, 1fr)`,
                gridTemplateRows: `repeat(${rows}, 1fr)`,
                width: containerSize,
                height: containerSize,
                ...style,
            }}
        >
            {spans}
        </div>
    );
};

export default MagnetLines;
