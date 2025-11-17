import { About, Specials, Gardening } from "@/components/Home";
import Footer from "@/components/Footer";
import { useEffect, useRef } from "react";
import { useCart } from "@/App";
import { getUserCart } from "@/api/User";

/**
 * The Home component is the main landing page of the application.
 *  It imports several sub-components like About, Specials, Gardening, and Footer,
 *  as well as hooks and API functions for managing and fetching the user's cart.
 *  The component uses the useRef hook to create a reference to a scrollable div and
 *  the useCart hook to get and set the state of the cart items.
 *  The useEffect hook is used to fetch the user's cart when the component mounts.
 *  If there's an error fetching the cart, it's logged to the console.
 */
export default function Home() {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [, setCartItems] = useCart();

    useEffect(() => {
        getUserCart()
            .then((res) => {
                if (!res.data) {
                    throw new Error("Error getting user cart");
                    // setCartItems(res.data);
                }
                setCartItems(res.data);
            })
            .catch((error) => {
                console.error(error);
            });
    }, []);

    return (
        <>
            <About specialsRef={scrollRef} />
            <Specials scrollRef={scrollRef} />
            {/* <Gardening /> */}
            <Footer />
        </>
    );
}
