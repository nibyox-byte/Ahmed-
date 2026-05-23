import React from 'react';

export default function About() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-3xl mx-auto prose prose-neutral dark:prose-invert">
        <h1 className="font-serif">About Gorilla Guardians Village</h1>
        <p className="text-lg lead">
          Gorilla Guardians Village is a non-profit community project located in Musanze, near the Volcanoes National Park in Rwanda.
        </p>
        
        <h2>Our Mission</h2>
        <p>
          We aim to improve the livelihoods of local communities living around Rwanda's Volcanoes National Park by providing alternative incentives to poaching. We empower former poachers to become conservationists and share their rich cultural heritage with visitors.
        </p>

        <h2>Conservation Through Culture</h2>
        <p>
          By visiting our village, purchasing our artisan crafts, or booking our experiences, you are directly contributing to the conservation of the endangered mountain gorillas. Your support provides a sustainable income for families, ensuring they no longer rely on forest resources.
        </p>

        <h2>What to Expect</h2>
        <ul>
          <li>Authentic traditional dances and music</li>
          <li>Insight into traditional medicine and healing</li>
          <li>Storytelling by village elders</li>
          <li>Hands-on craft making experiences</li>
          <li>Delicious traditional Rwandan cuisine</li>
        </ul>
      </div>
    </div>
  );
}
