// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import {
  findAiOverviewContainer,
  findResultContainer,
  isAiOverviewHeading,
  resolveResultTarget,
} from '../src/content/search-logic';

describe('search page helpers', () => {
  it('hides only the AI overview block, not the results root', () => {
    document.body.innerHTML = `
      <div id="search">
        <div id="rso">
          <div class="MjjYud"><div><h2 role="heading">AI Overview</h2><p>An AI answer with a lot of filler text.</p></div></div>
          <div class="MjjYud"><div class="g"><a href="https://good.example/"><h3>Good result</h3></a><p>Useful text</p></div></div>
        </div>
      </div>`;
    const heading = document.querySelector('h2')!;
    const container = findAiOverviewContainer(heading);
    expect(container).not.toBeNull();
    expect(container?.classList.contains('MjjYud')).toBe(true);
    expect(container?.textContent).toContain('An AI answer');
    expect(container?.textContent).not.toContain('Good result');
    expect(container?.id).toBe('');
  });

  it('recognizes English and Chinese AI overview headings', () => {
    expect(isAiOverviewHeading('AI Overview')).toBe(true);
    expect(isAiOverviewHeading('AI 概览')).toBe(true);
    expect(isAiOverviewHeading('AI 摘要')).toBe(true);
    expect(isAiOverviewHeading('AI is changing search')).toBe(false);
    expect(isAiOverviewHeading('Overview of AI')).toBe(false);
  });

  it('recognizes localized AI overview headings', () => {
    expect(isAiOverviewHeading('KI-Übersicht')).toBe(true);
    expect(isAiOverviewHeading('Aperçu IA')).toBe(true);
    expect(isAiOverviewHeading("Vue d'ensemble de l'IA")).toBe(true);
    expect(isAiOverviewHeading('AI による概要')).toBe(true);
    expect(isAiOverviewHeading('AI 개요')).toBe(true);
    expect(isAiOverviewHeading('Vista general de IA')).toBe(true);
    expect(isAiOverviewHeading('Visión general creada por IA')).toBe(true);
    expect(isAiOverviewHeading('Resumen de IA')).toBe(true);
    expect(isAiOverviewHeading('Visão geral criada por IA')).toBe(true);
    expect(isAiOverviewHeading("Panoramica sull'IA")).toBe(true);
    expect(isAiOverviewHeading('Обзор от ИИ')).toBe(true);
    expect(isAiOverviewHeading('نظرة عامة بالذكاء الاصطناعي')).toBe(true);
    expect(isAiOverviewHeading('AI ओवरव्यू')).toBe(true);
    expect(isAiOverviewHeading('Übersicht über KI')).toBe(false);
    expect(isAiOverviewHeading('Resumen de noticias')).toBe(false);
  });

  it('finds one result container and avoids swallowing the whole list', () => {
    document.body.innerHTML = `
      <div id="rso">
        <div class="MjjYud"><div class="g"><a href="https://slop.example/a"><h3>Slop result</h3></a><p>Filler</p></div></div>
        <div class="MjjYud"><div class="g"><a href="https://good.example/a"><h3>Good result</h3></a><p>Useful</p></div></div>
      </div>`;
    const anchor = document.querySelector('a')!;
    const container = findResultContainer(anchor, 'google');
    expect(container).not.toBeNull();
    expect(container?.tagName).toBe('DIV');
    expect(container?.classList.contains('MjjYud')).toBe(true);
    expect(container?.textContent).toContain('Slop result');
    expect(container?.textContent).not.toContain('Good result');
  });

  it('handles nested Google containers by choosing the outermost sane result', () => {
    document.body.innerHTML = `
      <div id="rso">
        <div class="MjjYud">
          <div data-hveid="abc" class="g">
            <a href="https://slop.example/a"><h3>Slop result</h3></a>
            <p>Filler</p>
          </div>
        </div>
      </div>`;
    const container = findResultContainer(document.querySelector('a')!, 'google');
    expect(container?.classList.contains('MjjYud')).toBe(true);
  });

  it('resolves Google and DuckDuckGo redirect links', () => {
    expect(
      resolveResultTarget(
        '/url?q=https%3A%2F%2Fexample.com%2Farticle&sa=U',
        'https://www.google.com/search?q=test',
      )?.hostname,
    ).toBe('example.com');
    expect(
      resolveResultTarget(
        '//duckduckgo.com/l/?uddg=https%3A%2F%2Fexample.org%2Fx',
        'https://duckduckgo.com/?q=test',
      )?.hostname,
    ).toBe('example.org');
    expect(resolveResultTarget('javascript:alert(1)', 'https://www.google.com/search?q=x')).toBeNull();
    expect(resolveResultTarget('https://good.example/a', 'https://www.google.com/search?q=x')?.pathname).toBe('/a');
  });
});
