export default function ProgressCircle({ progress,size }) {
    const offset = progress  * 56.5;
    return (
        <svg width={size} height={size} viewBox="-25 -25 250 250" version="1.1" xmlns="http://www.w3.org/2000/svg" style="transform:rotate(-90deg)">
            <circle r="90" cx="100" cy="100" fill="transparent" stroke="#e0e0e0" stroke-width="16px"></circle>
            <circle r="90" cx="100" cy="100" stroke="#76e5b1" stroke-width="16px" stroke-linecap="round" stroke-dashoffset={offset}px fill="transparent" stroke-dasharray="565.48px"></circle>
            <text x="73px" y="117px" fill="#6bdba7" font-size="52px" font-weight="bold" style="transform:rotate(90deg) translate(0px, -196px)">45</text>
        </svg>
    );
}