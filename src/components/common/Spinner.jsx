const Spinner = ({ size = 32 }) => {
    return (
        <div
            className="animate-spin rounded-full border-t-white border-zinc-700"
            style={{
                width: size,
                height: size,
                borderWidth: "2px",
                borderTopColor: "white",
                borderColor: "rgba(255,255,255,0.2)",
            }}
        />
    );
};

export default Spinner;
