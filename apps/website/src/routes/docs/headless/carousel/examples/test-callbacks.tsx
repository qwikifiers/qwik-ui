import { component$, useSignal, useStyles$ } from '@builder.io/qwik';
import { Carousel } from '@qwik-ui/headless';

export default component$(() => {
  useStyles$(styles);

  const colors = ['red', 'green', 'blue'];
  const isPlaying = useSignal(false);
  const calls = useSignal<string[]>([]);

  return (
    <>
      <Carousel.Root
        class="carousel-root"
        gap={30}
        autoPlayIntervalMs={3500}
        bind:autoplay={isPlaying}
      >
        <Carousel.Stepper class="carousel-stepper">
          {colors.map((color, index) => (
            <Carousel.Step
              key={color}
              class="carousel-step"
              onClick$={() => {
                calls.value = [...calls.value, `step ${index + 1}`];
              }}
            >
              {color}
            </Carousel.Step>
          ))}
        </Carousel.Stepper>
        <div class="carousel-buttons">
          <Carousel.Player
            onClick$={() => {
              calls.value = [...calls.value, 'player'];
            }}
          >
            Play
          </Carousel.Player>
          <Carousel.Next
            onClick$={() => {
              calls.value = [...calls.value, 'next'];
            }}
          >
            Next
          </Carousel.Next>
        </div>
        <Carousel.Scroller class="carousel-scroller">
          {colors.map((color) => (
            <Carousel.Slide key={color} class="carousel-slide">
              {color}
            </Carousel.Slide>
          ))}
        </Carousel.Scroller>
      </Carousel.Root>
      <p data-testid="calls">onClick$ calls: {JSON.stringify(calls.value)}</p>
      <p>isPlaying: {isPlaying.value.toString()}</p>
    </>
  );
});
// internal
import styles from './carousel.css?inline';
