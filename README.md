# Simran’s Graduation

A static watch page for Friday, December 11, 2026. Guests are invited to join at 10:45 AM CST. The supplied YouTube Live listing shows a scheduled stream start of 11:00 AM CST.

## Publish on GitHub Pages

1. Extract the ZIP and create a public GitHub repository, for example `simran-graduation`.
2. Upload the extracted files to the repository root. Keep `index.html` next to the `assets` folder.
3. In **Settings → Pages**, select **Deploy from a branch**, choose **main** and **/(root)**, then click **Save**.
4. When GitHub displays **Visit site**, open the link in a private browser window and share the resulting URL with guests. For a project repository the address is typically `https://YOUR-USERNAME.github.io/simran-graduation/`.

## Watch and celebrate

- The page embeds the YouTube livestream. **Open on YouTube** always points to the original link and is the fallback if the organizer disables embedding or a device blocks the player. The organizer controls stream availability, timing and access.
- **Save screenshot** asks for consent the first time on supported desktop browsers. Choose **this tab** when prompted. The first click and each later click in the same sharing session downloads a PNG of the visible tab. Press **Stop screen sharing** when finished. The site does not send the capture anywhere. On iPhone and Android, the screenshot button shows the built-in phone shortcut. Mobile browsers cannot automatically capture the cross-origin YouTube player without native screen capture, so guests press the device buttons at the moment they want the photo. Use the on-page YouTube player to include the ceremony in a tab capture.
- The auditorium player includes an original locally bundled, gently rhythmic instrumental loop. The page tries to begin music when the curtains open. Browsers may block automatic audio, so guests can use **Play music**. The player stops at the scheduled 11:00 AM CST start, or as soon as the embedded YouTube player reports playback. Guests can also pause it at any time. The music is original and synthesized for this page.
- Both the 10:45 AM CST invitation and 11:00 AM CST YouTube start are shown in each visitor’s local timezone when JavaScript is enabled.
- **Throw confetti** plays a three-second celebration on the visitor’s screen. Reduced-motion visitors see stationary confetti for the same duration.
- The graduation photo is an illustration of a generic graduate.

For a local preview, run `python3 -m http.server 8000` from this folder and open `http://localhost:8000`. Test the embedded player on the published GitHub Pages HTTPS address in a private window before sharing. A local file preview or an embedded preview in another app can produce YouTube error 153 because YouTube cannot identify the site. If YouTube returns 101 or 150, the ceremony owner has blocked embedding and must enable it on the video. The Open on YouTube link remains available.

The page opens with a slow photographic velvet curtain animation for visitors who allow motion. The livestream sits on an auditorium stage with seats and house lighting visible. Guests who prefer reduced motion see the stage immediately.

The camera and confetti icon buttons sit beside the livestream heading, immediately above the player. On phones, the player fills the screen width. The Full screen control expands the player to the available display area when the browser supports it. The 16:9 video may show unused space in portrait full screen, so landscape orientation gives a larger picture.
