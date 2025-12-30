import React from 'react';
import TreeNode from './TreeNode';
import { orgData } from '../data/orgData';

const OrgChart = () => {
    return (
        <div className="flex flex-col items-center pt-20 pb-20 overflow-auto min-h-screen">
            <h2 className="text-3xl font-bold text-white mb-10">전사 조직도</h2>
            <div className="animate-slideUp">
                <TreeNode node={orgData} />
            </div>
        </div>
    );
};

export default OrgChart;
