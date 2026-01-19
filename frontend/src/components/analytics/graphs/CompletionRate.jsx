import React from 'react'
import Highcharts from 'highcharts'
import HighchartsReact from 'highcharts-react-official'
import { Container, Button, Alert } from 'react-bootstrap'
import ChartPanel from './ChartPanel.jsx'
const CompletionRate = ({ categories = [], completionPercentages = [] }) => {
    const options = {
        chart: {
            type: "column",
        },

        title: {
            text: "Tagger Completion Rate",
        },

        xAxis: {
            categories,
            title: {
                text: "Tagger",
            },
        },

        yAxis: {
            min: 0,
            max: 100,
            title: {
                text: "Completion (%)",
            },
            labels: {
                format: "{value}%",
            },
        },

        tooltip: {
            formatter: function () {
                const tagger = data[this.point.index];
                return `
        <b>${this.x}</b><br/>
        Tagged: ${tagger.tagger_count} / ${tagger.tagger_total}<br/>
        Completion: <b>${this.y}%</b>
      `;
            },
        },

        plotOptions: {
            column: {
                dataLabels: {
                    enabled: true,
                    format: "{y}%",
                },
            },
        },

        series: [
            {
                name: "Completion %",
                data: completionPercentages,
            },
        ],

        credits: {
            enabled: false,
        },
    };
    return (
        <ChartPanel
            title="ניתוח מתייגים"
            subtitle="אחוז השלמה פר מתייג"
            loading={false}

        >
            <HighchartsReact highcharts={Highcharts} options={options} />
        </ChartPanel>
    )
}

export default CompletionRate
