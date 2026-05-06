import { useEffect } from "react";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
    const [fontsLoaded, fontError] = useFonts({
        Upheaval: require("../assets/fonts/upheavtt.ttf"),
    });

    useEffect(() => {
        if (fontsLoaded || fontError) {
            SplashScreen.hideAsync();
        }
    }, [fontsLoaded, fontError]);

    if (!fontsLoaded && !fontError) {
        return null;
    }

    return (
        <>
            <StatusBar style="dark" />
            <Stack
                screenOptions={{
                    headerStyle: { backgroundColor: "#fff" },
                    headerTintColor: "#1C1C1E",
                    headerTitleStyle: { fontWeight: "700", fontSize: 18 },
                    headerShadowVisible: false,
                }}
            >
                <Stack.Screen name="index" options={{ headerShown: false }} />
                <Stack.Screen
                    name="receipt"
                    options={{ title: "Simula scontrino" }}
                />
                <Stack.Screen name="history" options={{ title: "Storico" }} />
                <Stack.Screen
                    name="settings"
                    options={{ title: "Impostazioni" }}
                />
            </Stack>
        </>
    );
}
