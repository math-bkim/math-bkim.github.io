/*
  다크 모드 스위치.
  처음에는 방문자의 시스템 설정을 따른다. 시스템이 밝은 모드면 밝게, 어두운 모드면 어둡게 시작한다.
  방문자가 스위치로 시스템 설정과 다른 모드를 고르면 그 선택이 브라우저에 저장되어
  다른 페이지와 다음 방문에도 유지된다. 스위치로 시스템 설정과 같은 모드로 되돌리면
  저장된 선택을 지우고 다시 시스템 설정을 따른다.
  이 파일은 <head>에서 먼저 읽혀, 화면이 그려지기 전에 저장된 선택을 적용한다.
*/
(function () {
  'use strict';

  var KEY = 'theme';
  var root = document.documentElement;
  var lightQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;

  function systemTheme() {
    return lightQuery && lightQuery.matches ? 'light' : 'dark';
  }

  function readStored() {
    try {
      var value = window.localStorage.getItem(KEY);
      return value === 'light' || value === 'dark' ? value : null;
    } catch (e) {
      return null;
    }
  }

  function store(value) {
    try {
      if (value === null) {
        window.localStorage.removeItem(KEY);
      } else {
        window.localStorage.setItem(KEY, value);
      }
    } catch (e) {
      /* 저장이 막힌 브라우저에서는 이번 페이지에만 적용된다. */
    }
  }

  /* chosen이 null이면 시스템 설정을 따르는 상태다. */
  var chosen = readStored();

  function currentTheme() {
    return chosen || systemTheme();
  }

  function apply() {
    if (chosen) {
      root.setAttribute('data-theme', chosen);
    } else {
      root.removeAttribute('data-theme');
    }
  }

  apply();

  function setUp() {
    var button = document.getElementById('theme-toggle');
    if (!button) {
      return;
    }
    var stateText = button.querySelector('.theme-toggle-state');

    function render() {
      var dark = currentTheme() === 'dark';
      button.setAttribute('aria-checked', dark ? 'true' : 'false');
      if (stateText) {
        stateText.textContent = dark ? 'On' : 'Off';
      }
    }

    button.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      chosen = next === systemTheme() ? null : next;
      store(chosen);
      apply();
      render();
    });

    /* 페이지가 열려 있는 동안 시스템 설정이 바뀌면 스위치 상태도 맞춘다. */
    if (lightQuery) {
      if (lightQuery.addEventListener) {
        lightQuery.addEventListener('change', render);
      } else if (lightQuery.addListener) {
        lightQuery.addListener(render);
      }
    }

    render();
    button.hidden = false;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setUp);
  } else {
    setUp();
  }
})();
