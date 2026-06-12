import serial
import pandas as pd
import os

PORT = "COM11"
BAUD = 115200

ser = serial.Serial(PORT, BAUD, timeout=1)

filename = "dataset.csv"

if not os.path.exists(filename):
    df = pd.DataFrame(columns=[
        "AX",
        "AY",
        "AZ",
        "Pressure",
        "Distance",
        "IR",
        "Activity"
    ])
    df.to_csv(filename, index=False)

print("Recording Started...")

activity = input(
    "Enter Activity (Walking/Standing/Sitting/Fall): "
)

while True:
    try:

        line = ser.readline().decode().strip()

        values = line.split(",")

        if len(values) == 6:

            row = {
                "AX": values[0],
                "AY": values[1],
                "AZ": values[2],
                "Pressure": values[3],
                "Distance": values[4],
                "IR": values[5],
                "Activity": activity
            }

            pd.DataFrame([row]).to_csv(
                filename,
                mode="a",
                header=False,
                index=False
            )

            print(row)

    except Exception as e:
        print(e)