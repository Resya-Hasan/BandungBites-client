import type { ButtonHTMLAttributes } from "react";
import type { IconType } from "react-icons";

type buttonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    name?: string;
    IconButton?: IconType;
}

export const Button = ({ name, IconButton, className = "", ...props }: buttonProps) => {
    return (
        <button
            {...props}
            className={`${className}`}
        >
            {name}
            {IconButton && <IconButton />}
        </button>
    )
}