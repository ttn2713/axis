"""Headless browser behavior check for the campaign/core loop.

Run from the project root:
    python tests/browser-smoke.py

Requires Python Selenium and Chrome. The script starts its own static server.
"""

from __future__ import annotations

import functools
import http.server
import threading
import time
from pathlib import Path

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.chrome.options import Options

ROOT = Path(__file__).resolve().parent.parent
PORT = 8139


def start_server():
    handler = functools.partial(
        http.server.SimpleHTTPRequestHandler, directory=str(ROOT)
    )
    server = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server


def make_driver():
    options = Options()
    options.add_argument("--headless=new")
    options.add_argument("--window-size=1200,1000")
    options.add_argument("--force-device-scale-factor=1")
    options.set_capability("goog:loggingPrefs", {"browser": "ALL"})
    return webdriver.Chrome(options=options)


def state(driver):
    return driver.execute_script("return window.__AXIS_DEBUG__.state()")


def click_world(driver, wx, wy, button=0):
    info = state(driver)
    size = driver.find_element(By.ID, "field").size
    scale = size["height"] / 16
    x = size["width"] / 2 + (wx - info["camera"]) * scale
    y = size["height"] / 2 - (wy - info["cameraY"]) * scale
    driver.execute_script(
        """
        const c = document.getElementById('field');
        const r = c.getBoundingClientRect();
        const x = r.left + arguments[0];
        const y = r.top + arguments[1];
        c.dispatchEvent(new PointerEvent('pointermove', {clientX:x, clientY:y, button:0, buttons:0, bubbles:true, pointerId:1}));
        c.dispatchEvent(new PointerEvent('pointerdown', {clientX:x, clientY:y, button:arguments[2], buttons:1, bubbles:true, pointerId:1}));
        """,
        x,
        y,
        button,
    )


def press(driver, code):
    driver.execute_script(
        f"""
        window.dispatchEvent(new KeyboardEvent('keydown', {{code:'{code}', bubbles:true}}));
        window.dispatchEvent(new KeyboardEvent('keyup', {{code:'{code}', bubbles:true}}));
        """
    )
    time.sleep(0.04)


def main():
    server = start_server()
    driver = make_driver()
    try:
        driver.get(f"http://127.0.0.1:{PORT}/?debug")
        time.sleep(0.8)
        driver.execute_script('localStorage.removeItem("axis-progress-v2")')
        driver.refresh()
        time.sleep(0.8)

        cards = driver.find_elements(By.CSS_SELECTOR, ".level-card")
        assert len(cards) == 3, "expected three level cards"
        driver.find_element(By.ID, "startGameBtn").click()
        time.sleep(0.4)
        initial = state(driver)
        assert initial["levelName"] == "AXIS"
        assert initial["coreHp"] == 20
        assert initial["points"] == 500

        driver.execute_script(
            "window.__AXIS_DEBUG__.setCoreHp(1);"
            "window.__AXIS_DEBUG__.damageCore(5);"
        )
        time.sleep(0.3)
        assert state(driver)["coreHp"] == 0
        assert not driver.find_element(By.ID, "gameOver").get_attribute("hidden")

        driver.find_element(By.ID, "restartBtn").click()
        time.sleep(0.4)
        assert state(driver)["coreHp"] == 20

        # Fireball placement and equation configuration exercise the range module.
        driver.execute_script(
            "window.__AXIS_DEBUG__.grantPoints(3000);"
            "window.__AXIS_DEBUG__.setPlayer(3, 0.26);"
            "document.getElementById('tutorialOne').style.display='none';"
            "document.getElementById('tutorialTwo').style.display='none';"
        )
        click_world(driver, 0, 15, 2)
        time.sleep(0.2)
        press(driver, "Digit2")
        click_world(driver, 3, 2.2)
        time.sleep(0.2)
        press(driver, "Digit4")
        click_world(driver, 3, 2.6)
        time.sleep(3.6)
        assert not driver.find_element(By.ID, "configDialog").get_attribute(
            "hidden"
        ), "fireball config should open after construction"
        equation = driver.find_element(By.ID, "configEquation")
        equation.clear()
        equation.send_keys("y = -(x - 1)^2 + 3")
        driver.find_element(By.ID, "configConfirm").click()
        time.sleep(0.3)
        fireballs = [
            building
            for building in state(driver)["buildings"]
            if building["type"] == "fireball"
        ]
        assert len(fireballs) == 1
        assert fireballs[0]["configured"] is True
        press(driver, "Escape")
        time.sleep(0.2)

        driver.execute_script("window.__AXIS_DEBUG__.damagePlayer(10)")
        time.sleep(0.2)
        assert state(driver)["playerDown"] is True
        time.sleep(3.3)
        assert state(driver)["playerDown"] is False

        driver.execute_script(
            "window.__AXIS_DEBUG__.clearMonsters();"
            "window.__AXIS_DEBUG__.setWave(3);"
            "window.__AXIS_DEBUG__.nextWave();"
        )
        time.sleep(1.8)
        driver.execute_script("window.__AXIS_DEBUG__.killAllMonsters()")
        time.sleep(0.8)
        assert state(driver)["levelComplete"] is True
        assert not driver.find_element(
            By.ID, "levelComplete"
        ).get_attribute("hidden")

        driver.find_element(By.ID, "nextLevelBtn").click()
        time.sleep(0.5)
        next_state = state(driver)
        assert next_state["levelName"] == "CRESCENT"
        assert next_state["points"] == 600
        assert next_state["coreHp"] == 20

        # Level 2 final wave.
        driver.execute_script(
            "window.__AXIS_DEBUG__.setWave(4);"
            "window.__AXIS_DEBUG__.nextWave();"
        )
        time.sleep(2.8)
        driver.execute_script("window.__AXIS_DEBUG__.killAllMonsters()")
        time.sleep(0.9)
        assert state(driver)["levelComplete"] is True
        driver.find_element(By.ID, "nextLevelBtn").click()
        time.sleep(0.5)
        level_three = state(driver)
        assert level_three["levelName"] == "WARDEN"
        assert level_three["coreHp"] == 25
        assert level_three["points"] == 800

        # Level 3 final wave contains the boss.
        driver.execute_script(
            "window.__AXIS_DEBUG__.setWave(5);"
            "window.__AXIS_DEBUG__.nextWave();"
        )
        time.sleep(3.8)
        bosses = [m for m in state(driver)["monsters"] if m.get("boss")]
        assert len(bosses) == 1
        driver.execute_script("window.__AXIS_DEBUG__.killAllMonsters()")
        time.sleep(0.9)
        assert state(driver)["levelComplete"] is True
        assert driver.find_element(By.ID, "nextLevelBtn").get_attribute(
            "disabled"
        )

        errors = [
            entry
            for entry in driver.get_log("browser")
            if entry["level"] == "SEVERE" and "favicon" not in entry["message"]
        ]
        assert not errors, errors
        print("browser smoke passed")
    finally:
        driver.quit()
        server.shutdown()


if __name__ == "__main__":
    main()
