'use client'

import { SplineScene } from "./ui/splite";
import { Card } from "./ui/card";
import { Spotlight } from "./ui/spotlight";

export function SplineSceneBasic({ onLoad }: { onLoad?: () => void }) {
    return (
        <Card className="w-full h-full bg-black/[0.96] relative overflow-hidden border-neutral-800 border-0 shadow-none bg-transparent">
            <Spotlight
                className="-top-40 left-0 md:left-60 md:-top-20"
                fill="white"
            />

            <div className="flex h-full items-center justify-center">
                <div className="flex-1 h-full relative w-full">
                    <SplineScene
                        scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode"
                        className="w-full h-full"
                        onLoad={onLoad}
                    />
                </div>
            </div>
        </Card>
    )
}
