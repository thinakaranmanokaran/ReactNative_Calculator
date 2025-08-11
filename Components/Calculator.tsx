import { StyleSheet, Text, TouchableOpacity, View, Animated, Easing } from "react-native";
import React, { useEffect, useRef, useState } from "react";
import { Colors } from "@/utils/Colors";
import Button from "./Button";
import Octicons from '@expo/vector-icons/Octicons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Calculator = () => {
    const [firstValue, setFirstValue] = useState("");
    const [displayValue, setDisplayValue] = useState("0");
    const [operator, setOperator] = useState("");
    const [expression, setExpression] = useState(""); // full equation display
    const [history, setHistory] = useState<string[]>([]);
    const [showHistory, setShowHistory] = useState(false);
    const slideAnim = useRef(new Animated.Value(0)).current; // 0 = hidden, 1 = shown

    useEffect(() => {
        const loadHistory = async () => {
            try {
                const storedHistory = await AsyncStorage.getItem("calcHistory");
                if (storedHistory) {
                    setHistory(JSON.parse(storedHistory));
                }
            } catch (err) {
                console.log("Error loading history:", err);
            }
        };
        loadHistory();
    }, []);

    const handleNumberInput = (num: string) => {
        if (displayValue === "0") {
            setDisplayValue(num);
        } else {
            setDisplayValue(displayValue + num);
        }
        setExpression(expression + num);
    };

    const handleOperatorInput = (op: string) => {
        if (!expression) return; // don't allow operator first

        // If last char is an operator, replace it
        if (/[\+\-\*\/%]$/.test(expression)) {
            setExpression(expression.slice(0, -1) + op);
        } else {
            setExpression(expression + op);
        }

        setOperator(op);
        setDisplayValue("0");
    };

    const handleCalculation = async () => {
        try {
            if (!expression || /[+\-*/%]$/.test(expression)) {
                return; // Block calculation if empty or ends with an operator
            }

            const fixedExpression = expression.replace(/%/g, "/100");
            const result = eval(fixedExpression);

            setFirstValue(expression);
            setExpression(result.toString());

            // New history item: "expression = result"
            const newEntry = `${expression} = ${result}`;

            // Update state
            const updatedHistory = [newEntry, ...history]; // latest first
            setHistory(updatedHistory);

            // Save to AsyncStorage
            await AsyncStorage.setItem("calcHistory", JSON.stringify(updatedHistory));

        } catch {
            setExpression("Error");
        }
    };

    const handleClear = () => {
        setDisplayValue("0");
        setOperator("");
        setFirstValue("");
        setExpression("")
    };

    const handleDelete = () => {
        if (expression) {
            if (expression.length === 1) {
                setExpression("");
                setDisplayValue("0");
            } else {
                setExpression(expression.slice(0, -1));
                setDisplayValue(displayValue.length > 1 ? displayValue.slice(0, -1) : "0");
            }
        } else {
            if (displayValue.length === 1) {
                setDisplayValue("0");
            } else {
                setDisplayValue(displayValue.slice(0, -1));
            }
        }
    };

    const clearHistory = async () => {
        try {
            await AsyncStorage.removeItem("calcHistory");
            setHistory([]);
        } catch (err) {
            console.log("Error clearing history:", err);
        }
    };

    const getFontSize = () => {
        const len = expression ? expression.length : displayValue.length;

        if (len <= 8) return 70;   // normal large size
        if (len <= 12) return 50;  // slightly smaller
        if (len <= 18) return 35;  // smaller
        return 25;                 // smallest for very long numbers
    };

    const toggleHistory = () => {
        const toValue = showHistory ? 0 : 1;
        setShowHistory(!showHistory);

        Animated.timing(slideAnim, {
            toValue,
            duration: 300,
            easing: Easing.ease,
            useNativeDriver: true,
        }).start();
    };

    return (
        <View style={styles.container}>
            <View style={styles.display}>
                <Text style={{ fontSize: 30, fontWeight: "300" }}>
                    {firstValue}
                </Text>
                <Text style={{ fontSize: getFontSize(), fontWeight: "300" }}>{!expression ? displayValue : expression}</Text>
            </View>
            <View style={styles.keypad}>
                <Button title="C" type="top" onPress={handleClear} />
                <Button title="⌫" type="top" onPress={handleDelete} />
                <Button title="%" type="top" onPress={() => handleOperatorInput("%")} />
                <Button
                    title="÷"
                    type="right"
                    onPress={() => handleOperatorInput("/")}
                />
                <Button
                    title="7"
                    type="number"
                    onPress={() => handleNumberInput("7")}
                />
                <Button
                    title="8"
                    type="number"
                    onPress={() => handleNumberInput("8")}
                />
                <Button
                    title="9"
                    type="number"
                    onPress={() => handleNumberInput("9")}
                />
                <Button
                    title="x"
                    type="right"
                    onPress={() => handleOperatorInput("*")}
                />
                <Button
                    title="6"
                    type="number"
                    onPress={() => handleNumberInput("6")}
                />
                <Button
                    title="5"
                    type="number"
                    onPress={() => handleNumberInput("5")}
                />
                <Button
                    title="4"
                    type="number"
                    onPress={() => handleNumberInput("4")}
                />
                <Button
                    title="-"
                    type="right"
                    onPress={() => handleOperatorInput("-")}
                />
                <Button
                    title="1"
                    type="number"
                    onPress={() => handleNumberInput("1")}
                />
                <Button
                    title="2"
                    type="number"
                    onPress={() => handleNumberInput("2")}
                />
                <Button
                    title="3"
                    type="number"
                    onPress={() => handleNumberInput("3")}
                />
                <Button
                    title="+"
                    type="right"
                    onPress={() => handleOperatorInput("+")}
                />
                <Button
                    title={<Octicons name="history" size={24} color="black" />}
                    type="number"
                    onPress={toggleHistory}
                />
                <Button
                    title="0"
                    type="number"
                    onPress={() => handleNumberInput("0")}
                />
                <Button
                    title="."
                    type="number"
                    onPress={() => handleNumberInput(".")}
                />
                <Button title="=" type="right" onPress={handleCalculation} />
            </View>
            <Animated.View
                style={[
                    styles.history,
                    {
                        transform: [
                            {
                                translateY: slideAnim.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [600, 0], // adjust "300" to your panel height
                                }),
                            },
                        ],
                    },
                ]}
            >
                <View style={{ padding: 20, backgroundColor: "#eee", flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <View>
                        <View style={{ display: "flex", flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                            <Text style={{ fontSize: 24, fontWeight: "bold" }}>History</Text>
                            <TouchableOpacity onPress={toggleHistory}>
                                <Text style={{ fontSize: 18, fontWeight: "bold" }}>Close</Text>
                            </TouchableOpacity>
                        </View>
                        {history.map((item, index) => (
                            <Text key={index} style={{ fontSize: 16, textAlign: "right" }}>
                                {item}
                            </Text>
                        ))}
                    </View>
                    <TouchableOpacity onPress={clearHistory}>
                        <Text style={{ color: "red", backgroundColor: "black", padding: 16, borderRadius: 16, textAlign: "center" }}>Clear History</Text>
                    </TouchableOpacity>
                </View>
            </Animated.View>
        </View>
    );
};

export default Calculator;

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    display: {
        flex: 1,
        backgroundColor: Colors.gray,
        paddingVertical: 20,
        paddingHorizontal: 20,
        alignItems: "flex-end",
        justifyContent: "flex-end",
    },
    keypad: {
        // flex: 2,
        backgroundColor: Colors.light,
        flexDirection: "row",
        flexWrap: "wrap",
        // justifyContent: "center",
        // gap: 10,
        // padding: 30,
    },
    history: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: 600, // must match your outputRange height
        backgroundColor: "#eee",
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        overflow: "hidden",
    },
});
