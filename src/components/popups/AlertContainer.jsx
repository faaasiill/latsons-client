import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ErrorAlert } from "./ErrorAlert";
import { SuccessAlert } from "./SuccessAlert";
import { WarningAlert } from "./WarningAlert";

const AlertContainer = ({ alerts, removeAlert }) => {
    return (
        <AnimatePresence mode="sync">
            {alerts.map((alert, index) => {
                const Component =
                    alert.type === "error"
                        ? ErrorAlert
                        : alert.type === "warning"
                        ? WarningAlert
                        : SuccessAlert;

                return (
                    <motion.div
                        key={alert.id}
                        style={{ top: `${1 + index * 5.5}rem` }}
                        className="fixed left-0 right-0 z-[9999]"
                    >
                        <Component
                            message={alert.message}
                            onClose={() => removeAlert(alert.id)}
                        />
                    </motion.div>
                );
            })}
        </AnimatePresence>
    );
};

export default AlertContainer;
