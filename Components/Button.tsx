import { StyleSheet, Text, TouchableOpacity, Dimensions } from "react-native";
import React, { ReactNode } from "react";
import { Colors } from "@/utils/Colors";

const { width } = Dimensions.get("window");

interface ButtonProps {
  title: string | ReactNode; // allow text OR icon
  type: "top" | "right" | "number";
  onPress: () => void; // more precise type
}

const Button = ({ title, type, onPress }: ButtonProps) => {
  return (
    <TouchableOpacity
      style={[
        styles.button,
        {
          backgroundColor:
            type === "top"
              ? Colors.btnDark
              : type === "right"
              ? Colors.btnRight
              : Colors.btnLight,
        },
      ]}
      onPress={onPress}
    >
      {typeof title === "string" ? (
        <Text
          style={{
            fontSize: 34,
            color: type === "number" ? Colors.black : Colors.white,
          }}
        >
          {title}
        </Text>
      ) : (
        title // directly render icon
      )}
    </TouchableOpacity>
  );
};

export default Button;

const styles = StyleSheet.create({
  button: {
    width: width * 0.22,
    height: width * 0.2,
    borderRadius: 10,
    margin: 5,
    padding: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.btnDark,
  },
});
