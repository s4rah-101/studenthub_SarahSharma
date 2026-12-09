import Icon from "../Icon";

// Heading used at the top of every dashboard panel: coloured icon + title
export default function PanelTitle({ icon, color, children, className = "" }) {
    return (
        <h2 className={"panel-title " + className}>
            <span className={"panel-icon " + color} aria-hidden="true">
                <Icon d={icon} className="size-[18px]" />
            </span>
            {children}
        </h2>
    );
}
