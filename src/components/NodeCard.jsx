import React from 'react';
import { User, Briefcase, Plus, Minus } from 'lucide-react';

const NodeCard = ({ node, isExpanded, onToggle, hasChildren }) => {
    return (
        <div className="relative flex flex-col items-center group">
            <div className="
        w-64 p-4 rounded-xl backdrop-blur-md bg-white/10 border border-white/20 shadow-xl
        transition-all duration-300 hover:scale-105 hover:bg-white/20 hover:shadow-2xl z-10
      ">
                <div className="flex items-center space-x-3 mb-2">
                    <div className="p-2 bg-blue-500/20 rounded-full text-blue-300">
                        <User size={20} />
                    </div>
                    <div>
                        <h3 className="text-white font-bold text-lg">{node.name}</h3>
                        <p className="text-gray-300 text-sm flex items-center gap-1">
                            <Briefcase size={12} /> {node.role}
                        </p>
                    </div>
                </div>
                <div className="mt-2 pt-2 border-t border-white/10 text-xs text-gray-400 uppercase tracking-widest">
                    {node.team}
                </div>
            </div>

            {/* Expand/Collapse Button */}
            {hasChildren && (
                <button
                    onClick={onToggle}
                    className="
            absolute -bottom-3 z-20 
            w-6 h-6 rounded-full bg-blue-600 text-white 
            flex items-center justify-center 
            hover:bg-blue-500 transition-colors focus:outline-none
          "
                >
                    {isExpanded ? <Minus size={14} /> : <Plus size={14} />}
                </button>
            )}
        </div>
    );
};

export default NodeCard;
