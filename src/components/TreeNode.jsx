import React, { useState } from 'react';
import NodeCard from './NodeCard';

const TreeNode = ({ node }) => {
    const [expanded, setExpanded] = useState(true);
    const hasChildren = node.children && node.children.length > 0;

    return (
        <div className="flex flex-col items-center">
            <NodeCard
                node={node}
                isExpanded={expanded}
                onToggle={() => setExpanded(!expanded)}
                hasChildren={hasChildren}
            />

            {hasChildren && expanded && (
                <div className="flex flex-col items-center animate-fadeIn">
                    {/* Vertical line from parent */}
                    <div className="w-px h-8 bg-gray-500/50"></div>

                    {/* Children Container */}
                    <div className="flex relative">
                        {/* Horizontal connection line */}
                        {node.children.length > 1 && (
                            <div className="absolute top-0 left-0 right-0 h-px bg-gray-500/50 -translate-y-1/2 select-none pointer-events-none"
                                style={{
                                    left: `calc(100% / ${node.children.length * 2})`,
                                    right: `calc(100% / ${node.children.length * 2})`
                                }}
                            />
                        )}

                        {node.children.map((child, index) => (
                            <div key={child.id} className="flex flex-col items-center px-4 relative">
                                {/* Vertical line to child */}
                                <div className="w-px h-8 bg-gray-500/50 absolute top-0 -translate-y-1/2"></div>
                                <div className="mt-8"> {/* Spacer for line */}
                                    <TreeNode node={child} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default TreeNode;
