export default function ProgressCircle({ progress, size }) {
    const radius = 90;
    const circumference = 2 * Math.PI * radius; // 565.48
    const offset = circumference - (progress / 100) * circumference;

    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 200 200"
            xmlns="http://www.w3.org/2000/svg"
        >
            <circle
                r={radius}
                cx="100"
                cy="100"
                fill="transparent"
                stroke="#e0e0e0"
                strokeWidth="16"
            />
            <circle
                r={radius}
                cx="100"
                cy="100"
                fill="transparent"
                stroke="#76e5b1"
                strokeWidth="16"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                style={{ transform: "rotate(-90deg)", transformOrigin: "center" }}
            />
            <text
                x="100"
                y="100"
                fill="#6bdba7"
                fontSize="60"
                fontWeight="bold"
                textAnchor="middle"
                dominantBaseline="central"
            >
                {Math.round(progress)}
            </text>
        </svg>
    );
}