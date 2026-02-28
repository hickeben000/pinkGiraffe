# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

### Running on a physical device (Expo Go)

The app uses `localhost:8000` by default, which only works in the browser. **On a phone, you must point the app to your computer's IP:**

1. Find your computer's local IP (e.g. `192.168.1.100`):
   - **Windows:** Run `ipconfig` and look for "IPv4 Address"
   - **Mac:** System Settings → Network, or run `ipconfig getifaddr en0`

2. Create a `.env` file in the project root:
   ```
   EXPO_PUBLIC_API_URL=http://YOUR_IP_HERE:8000
   ```
   Example: `EXPO_PUBLIC_API_URL=http://192.168.1.100:8000`

3. Run the Django backend so it accepts connections from your network:
   ```bash
   cd backend
   python manage.py runserver 0.0.0.0:8000
   ```

4. Restart Expo (`npx expo start`) and scan the QR code with Expo Go. Your phone and computer must be on the same Wi‑Fi network.

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
