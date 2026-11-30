# Foxglove Extensions

Foxglove extensions for visualizing ROS depth images and controlling ROS parameters.

| Extension | Description |
| --- | --- |
| [Compressed Depth Converter](./compressed-depth-converter/) | Decodes ROS `compressedDepth` images for display in the Image panel. |
| [Parameter Toggle Panel](./parameter-toggle-panel/) | Adds a switch for a boolean ROS parameter. |

## Installation

With Node.js and npm installed, run the following from the repository root. Use the directory for the extension you want to install.

```sh
cd compressed-depth-converter  # or parameter-toggle-panel
npm ci
npm run local-install
```

Restart Foxglove Desktop after installation.

## Compressed Depth Converter

Add an Image panel and select a topic carrying `compressedDepth` images. The extension converts ROS 1 `sensor_msgs/CompressedImage` and ROS 2 `sensor_msgs/msg/CompressedImage` messages to their corresponding `Image` schemas.

The converter supports PNG-compressed depth images with `16UC1` or `32FC1` encoding.

## Parameter Toggle Panel

1. Connect to a ROS data source that supports reading and writing parameters.
2. Add the **Parameter Toggle** panel to your layout.
3. In the panel settings, enter the parameter name as reported by the data source under **General** → **Parameter name**.
4. Click the switch to toggle the parameter. Customize the labels in **True label** and **False label**.

The switch becomes available when the data source reports a boolean value for the configured parameter.
