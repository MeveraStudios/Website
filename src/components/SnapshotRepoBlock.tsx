import { Tabs, CodeTabItem } from './docs/Tabs.tsx';

export default function SnapshotRepoBlock() {
  const maven = `<repository>
  <id>maven-snapshots</id>
  <url>https://central.sonatype.com/repository/maven-snapshots/</url>
</repository>`;

  const groovy = `maven {
    url = "https://central.sonatype.com/repository/maven-snapshots/"
}`;

  const kotlin = `maven {
    url = uri("https://central.sonatype.com/repository/maven-snapshots/")
}`;

  return (
    <Tabs defaultValue="maven" group="java-build-tools">
      <CodeTabItem value="maven" label="Maven" language="xml">{maven}</CodeTabItem>
      <CodeTabItem value="gradle-groovy" label="Gradle (Groovy)" language="groovy">{groovy}</CodeTabItem>
      <CodeTabItem value="gradle-kotlin" label="Gradle (Kotlin)" language="kotlin">{kotlin}</CodeTabItem>
    </Tabs>
  );
}
