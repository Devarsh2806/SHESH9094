import React from 'react';
import AppLayout from '../../components/layout/AppLayout';

const TemplatePage: React.FC = () => {
    return (
        <AppLayout>
            <div className="p-8 flex items-center justify-center min-h-[60vh] animate-enter">
                <div className="text-center space-y-4">
                    <div className="w-20 h-20 bg-[hsl(var(--clr-primary)/0.1)] rounded-3xl flex items-center justify-center mx-auto border border-[hsl(var(--clr-primary)/0.2)]">
                        <span className="text-3xl">??</span>
                    </div>
                    <h1 className="text-2xl font-bold text-[hsl(var(--text-primary))]">Intelligence Node Initializing</h1>
                    <p className="text-[hsl(var(--text-muted))] max-w-sm mx-auto">
                        This specialized intelligence node is being calibrated for the 3.0 Production Matrix.
                        Expected synchronization soon.
                    </p>
                </div>
            </div>
        </AppLayout>
    );
};

export default TemplatePage;
