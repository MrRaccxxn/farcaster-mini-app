import { sdk } from "@farcaster/frame-sdk";
import { useEffect } from "react";
import { FarGuesser } from "./components/FarGuesser";

function App() {
  useEffect(() => {
    sdk.actions.ready();
  }, []);

  return <FarGuesser />;
}

export default App;
