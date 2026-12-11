
import { Button } from "./button";
import { MdFavorite, MdFavoriteBorder } from "react-icons/md";

interface FavoriteButtonProps {
    isFavorite: boolean;
    isPopping?: boolean;
    onToggle: () => void;
}

const FavoriteButton = ({
    isFavorite,
    isPopping = false,
    onToggle
}: FavoriteButtonProps) => {
    return (
        <Button
            type="button"
            className={`absolute bottom-2 right-2 p-2 bg-white/80 hover:bg-white rounded-full shadow text-red-500 text-xl ${
                isPopping ? "heart-pop" : ""
            }`}
            IconButton={isFavorite ? MdFavorite : MdFavoriteBorder}
            onClick={onToggle}
        />
    );
};

export default FavoriteButton;
