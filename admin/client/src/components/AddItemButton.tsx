import { Button } from "@mui/material";

/**
 * The AddItemButton component is a functional component that manages the state and behavior of a button for adding new items. 
 * It receives 'setIsFormOpen' as a prop, which is a function used to control the visibility of the form in the parent component. 
 * The 'handleClick' function is used to handle the click event on the button. 
 * When the button is clicked, 'handleClick' toggles the value of 'isFormOpen', effectively opening or closing the form. 
 * The button is styled using the Material-UI Button component with the 'contained', 'success', and 'large' styles.
 */
export default function AddItemButton({ setIsFormOpen }: { setIsFormOpen: React.Dispatch<React.SetStateAction<boolean>> }) {
    const handleClick = () => {
        console.log("Add item button is clicked");
        setIsFormOpen((isFormOpen) => !isFormOpen);
    }
    return (
        <div className="flex justify-end">
            <Button
                variant="contained"
                color="success"
                size="large"
                onClick={() => handleClick()}
            >
                Add Item
            </Button>
        </div>

    )
}